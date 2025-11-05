import { Titolo } from "@bds/internauta-model";
import { TreeNode } from "primeng/api";

export class GenericTreeBds {
  /**
   * Converts a list of JSON tree nodes to a list of PrimeNG `TreeNode` objects.
   *
   * @param jsonTreeNodeList - The list of JSON tree nodes to convert.
   * @param iconExpanded - The icon to use for expanded tree nodes.
   * @param iconCollapsed - The icon to use for collapsed tree nodes.
   * @returns The list of PrimeNG `TreeNode` objects.
   */
  public castToPrimengTreeNodeList(
    jsonTreeNodeList: any[],
    originTreeId?: string,
    iconExpanded?: string,
    iconCollapsed?: string
  ): TreeNode[] {
    const treeNodeList: TreeNode[] = [];

    jsonTreeNodeList.forEach((node) => {
      const primengTreeNode: TreeNode = this.castToPrimengSingleTreeNode(node, originTreeId, iconExpanded, iconCollapsed);
      treeNodeList.push(primengTreeNode);
    });

    return treeNodeList;
  }

  /**
   * Converts a single JSON tree node to a PrimeNG `TreeNode` object.
   *
   * @param jsonTreeNode - The JSON tree node to convert.
   * @param iconExpanded - The icon to use for the expanded state of the tree node.
   * @param iconCollapsed - The icon to use for the collapsed state of the tree node.
   * @returns The PrimeNG `TreeNode` object.
   */
  public castToPrimengSingleTreeNode(
    jsonTreeNode: any,
    originTreeId?: string,
    iconExpanded?: string,
    iconCollapsed?: string
  ): TreeNode {
    const primengTreeNode: TreeNode = {};

    primengTreeNode.label = "";
    if (jsonTreeNode.description) {
      primengTreeNode.label = jsonTreeNode.description;
    }
    //creo oggetto da mettere dentro 'data'. Sarà un oggetto contenente più chiavi
    const jsonData = {
      object: jsonTreeNode.object,
      originTreeId: originTreeId,
      additionalInformations: jsonTreeNode.objectsMap ? jsonTreeNode.objectsMap : [],
    };
    primengTreeNode.data = jsonData;

    if (jsonTreeNode.key) {
      primengTreeNode.key = jsonTreeNode.key;
    }

    if (jsonTreeNode.children) {
      const childrens: TreeNode[] = jsonTreeNode.children;

      if (iconCollapsed) {
        primengTreeNode.collapsedIcon = iconCollapsed;
      }

      if (iconExpanded) {
        primengTreeNode.expandedIcon = iconExpanded;
      }
      //se ci sono figli casto prima quelli
      if (childrens.length > 0) {
        let treeNodeChildrens = [];
        treeNodeChildrens = this.castToPrimengTreeNodeList(childrens, originTreeId, iconExpanded, iconCollapsed);

        primengTreeNode.children = treeNodeChildrens;
      }
    }

    return primengTreeNode;
  }

  public castToGenericTreeList(primengTtreeNode: TreeNode[], originTreeId: string = null, alsoChildren: boolean = true): any[] {
    const treeNodeList: TreeNode[] = [];

    primengTtreeNode.forEach((node) => {
      const primengTreeNode: TreeNode = this.castToGenericTreeSingleTreeNode(node, originTreeId, alsoChildren);
      treeNodeList.push(primengTreeNode);
    });

    return treeNodeList;
  }
  public castToGenericTreeSingleTreeNode(treeNode: any, originTreeId: string = null, alsoChildren: boolean = true): any {
    const genericTreeNode: any = {};

    genericTreeNode.description = "";
    if (treeNode.label) {
      genericTreeNode.description = treeNode.description;
    }

    // creo oggetto da mettere dentro 'data'. Sarà un oggetto contenente più chiavi
    // const jsonData = {
    //   object: treeNode.object,
    //   originTreeId: originTreeId,
    // };

    let obj = treeNode.data.object as Titolo;
    genericTreeNode.object = obj;

    if (treeNode.key) {
      genericTreeNode.key = treeNode.key;
    }

    if (alsoChildren && treeNode.children) {
      const childrens: TreeNode[] = treeNode.children;

      //se ci sono figli casto prima quelli
      if (childrens.length > 0) {
        let treeNodeChildrens = [];
        treeNodeChildrens = this.castToGenericTreeList(childrens);

        genericTreeNode.children = treeNodeChildrens;
      }
    }

    return genericTreeNode;
  }
}
