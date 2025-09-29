lssMvcApp.controllerProvider.register("QuickLinksCtrl", ['$scope', 'commonLssService', '$http', '$state', function ($scope, commonLssService, $http, $state) {
    updateTokens();

    commonLssService.setTitle("Quick Links Maintenance");

    var preventAction = false;

    $scope.changeFlag = 0;

    var quickLinkId = -1;
    var quickLinkName = '';
    var quickLinkTitle = '';
    var userGroupId = '';
    var pageId = '';

    $scope.Labels = commonLssService.getCurrentLabels();

    var CorpUserGroupId = localStorageService.get("userProfileData").CorpUserGroupId;
    var UserGroupId = localStorageService.get("userProfileData").UserGroupId;
    if (!CorpUserGroupId || (CorpUserGroupId == '0'))
        $scope.userType = "B";//base
    else if (CorpUserGroupId && UserGroupId && (UserGroupId != '0'))
        $scope.userType = "D";
    else
        $scope.userType = "C";

    $.ajax({
        url: getQuickLinkSupportDataAPI,
        dataType: "json",
        data: {
            userType: $scope.userType
        },
        async: false,
        cache: false,
        success: function (result) {

            $scope.UserGroupsDataSource = jQuery.extend([], result.UserGroups);

            $scope.PagesDataSource = jQuery.extend([], result.Pages);
        },
        error: function (result) {
        }
    });

    $scope.quickLinksGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Quick Links Maintenance Export', 'quickLinksGrid'));

    $scope.quickLinksSource = new kendo.data.DataSource({
        transport: {
            parameterMap: function (options, operation) {
                if (operation !== "read" && options.models) {
                    return { models: kendo.stringify(options.models) };
                }
            },
            read: function (options) {
                $.ajax({
                    url: getQuickLinksAPI,
                    dataType: "json",
                    data: {
                        userType: $scope.userType
                    },
                    async: false,
                    cache: false,
                    success: function (result) {
                        options.success(result);
                    },
                    error: function (result) {
                    }
                });
            },
            create: function (options) {
                preventAction = false;
                var item = options.data;
                quickLinkId = -1;
                quickLinkName = item.QuickLinkName;
                quickLinkTitle = item.QuickLinkTitle;
                userGroupId = $("#UserGroupCombo").data("kendoDropDownList").value();
                pageId = $("#PageCombo").data("kendoDropDownList").value();

                $scope.insertOrUpdateQuickLink();
            },
            update: function (options) {
                preventAction = false;
                var item = options.data;
                quickLinkId = item.QuickLinkId;
                quickLinkName = item.QuickLinkName;
                quickLinkTitle = item.QuickLinkTitle;
                userGroupId = $("#UserGroupCombo").data("kendoDropDownList").value();
                pageId = $("#PageCombo").data("kendoDropDownList").value();

                $scope.insertOrUpdateQuickLink();
            },
        },
        schema: {
            model: {
                id: "QuickLinkId",
                fields: {
                    QuickLinkId: { type: "number" },
                    QuickLinkName: { type: "string", validation: { required: { message: $scope.Labels.NameRequired } } },
                    QuickLinkTitle: { type: "string", validation: { required: { message: $scope.Labels.TitleRequired } } },
                    UserGroupId: { type: "number" },
                    UserGroupCode: { type: "string", validation: { required: { message: $scope.Labels.UserGroupCodeRequired } } },
                    PageId: { type: "number" },
                    PageName: { type: "string", validation: { required: { message: $scope.Labels.PageNameRequired } } }
                }
            }
        },

        pageSize: $scope.quickLinksGridOptions.pageable.pageSize,

        requestStart: function (e) { //prevent grid navigation

            if (preventAction) {
                e.preventDefault();
            }
        }
    });

    $scope.insertOrUpdateQuickLink = function () {

        var quickLinks = $.grep($scope.quickLinksSource.data(), function (quickLink) {
            return (quickLink.UserGroupId == userGroupId) && (quickLink.QuickLinkTitle == quickLinkTitle) && (quickLink.QuickLinkId != quickLinkId);
        });
        if (quickLinks.length > 0) {
            bootbox.alert({ message: $scope.Labels.DuplicateTitleForUserGroup, title: $scope.Labels.LegalSolutionsSuite });
        } else {
            $.ajax({
                url: updateAPIURLWithData(saveQuickLinkAPI, {
                    quickLinkId: quickLinkId,
                    quickLinkName: quickLinkName,
                    quickLinkTitle: quickLinkTitle,
                    userGroupId: userGroupId,
                    pageId: pageId
                }),
                type: 'PUT',
                success: function (data, textStatus, xhr) {
                    var grid = $("#quickLinksGrid").data("kendoGrid");
                    grid.dataSource.read();
                },
                error: function (data, textStatus, xhr) {
                }
            });
        }
    };

    $scope.quickLinksGridOptions.dataSource = $scope.quickLinksSource;

    $scope.quickLinksGridOptions.toolbar = [{ name: "create", text: "", imageClass: "fa fa-plus-circle fa-2x fade1" }];
    $scope.quickLinksGridOptions.dataBound = datalength;
    $scope.quickLinksGridOptions.autobind = true;
    $scope.quickLinksGridOptions.editable = {
        mode: "inline",
        confirmation: false
    };

    $scope.quickLinksGridOptions.saveChanges = function () {
        preventAction = false;
    };
    $scope.quickLinksGridOptions.cancel = function () {
        preventAction = false;
    };

    $scope.quickLinksGridOptions.columns = [
        { field: "QuickLinkId", title: "QuickLinkId", hidden: true, menu: false },
        {
            field: "QuickLinkName", title: $scope.Labels.ColumnName
        },
        {
            field: "QuickLinkTitle", title: $scope.Labels.ColumnTitle
        },
        {
            field: "UserGroupCode", title: $scope.Labels.ColumnUserGroupCode, editor: userGroupEditor
        },
        {
            field: "PageName", title: $scope.Labels.ColumnPageName, editor: pageEditor
        },
        {
            command: [{ name: "edit", text: { edit: " ", cancel: " ", update: " " } }, { text: " ", imageClass: "k-icon k-delete", click: deleteItem }],
            title: "", width: "100px", menu: false
        }
    ];

    function datalength(kendoEvent) {
        preventAction = false;
        commonLssService.CheckGrid('LSS Quick Links Maintenance Export', 'quickLinksGrid');
    }

    function userGroupEditor(container, options) {
        $scope.userGroupId = options.model.UserGroupId;
        $('<input id="UserGroupCombo" required validationMessage = "' + $scope.Labels.UserGroupCodeRequired + '" name="' + options.field + '" data-text-field="UserGroupCD" data-value-field="UserGroupID" data-bind="value:' + options.field + '"/>')
            .appendTo(container)
            .kendoDropDownList({
                autoBind: true,
                change: function () {
                    loadPages()
                },
                dataSource: {
                    data: $scope.UserGroupsDataSource
                },
                dataBound: function (e) {
                    setTimeout(function () {
                        $('#UserGroupCombo').data('kendoDropDownList').select(function (dataItem) {
                            return dataItem.UserGroupID === $scope.userGroupId;
                        });
                    });
                }
            });

        var tooltipElement = $('<span class="k-invalid-msg" data-for="' + options.field + '"></span>');
        tooltipElement.appendTo(container);
    }

    function pageEditor(container, options) {
        $scope.PageId = options.model.PageId;
        var pagesDataSource = ($scope.PageId) ? $scope.PagesDataSource : [];

        $('<input id="PageCombo" required validationMessage = "' + $scope.Labels.PageNameRequired + '" name="' + options.field + '" data-text-field="PageName" data-value-field="PageId" data-bind="value:' + options.field + '"/>')
            .appendTo(container)
            .kendoDropDownList({
                autoBind: true,
                dataSource: {
                    data: pagesDataSource
                },
                dataBound: function (e) {
                    setTimeout(function () {
                        $('#PageCombo').data('kendoDropDownList').select(function (dataItem) {
                            return dataItem.PageId === $scope.PageId;
                        });
                    });
                }
            });

        var tooltipElement = $('<span class="k-invalid-msg" data-for="' + options.field + '"></span>');
        tooltipElement.appendTo(container);
    }

    $scope.quickLinksGridOptions.edit = function (e) {
        preventAction = true;
        var pagesCtrl = $("#PageCombo").data("kendoDropDownList");

        var userGroups = $.grep($scope.UserGroupsDataSource, function (user) { return user.UserGroupID == e.model.UserGroupId; });
        if ((userGroups.length == 1) && (e.model.UserGroupId != 0)) {

            var pageSource = jQuery.extend([], userGroups[0].Pages);

            pagesCtrl.dataSource.data(pageSource);
        }

    }

    function loadPages(e) {
        $scope.changeFlag = 1;
        var newUserGroupID = $("#UserGroupCombo").val();
        $("#PageCombo").val("").data("kendoDropDownList").text("");
        var pagesCtrl = $("#PageCombo").data("kendoDropDownList");

        var userGroups = $.grep($scope.UserGroupsDataSource, function (e) { return e.UserGroupID == newUserGroupID; });
        if (userGroups.length == 1) {

            var pageSource = jQuery.extend([], userGroups[0].Pages);

            pagesCtrl.dataSource.data(pageSource);
        }
    }

    function deleteItem(e) {
        if (e)
            e.preventDefault();
        var dataItem = this.dataItem($(e.currentTarget).closest("tr"));
        bootbox.dialog({
            message: $scope.Labels.DeleteConfirmation,
            title: "",
            buttons: {
                Yes: {
                    label: "Yes",
                    callback: function () {
                        quickLinkId = dataItem.QuickLinkId;

                        $.ajax({
                            url: updateAPIURLWithData(deleteQuickLinkAPI, {
                                quickLinkId: quickLinkId
                            }),
                            type: 'DELETE',
                            success: function (data, textStatus, xhr) {
                                var grid = $("#quickLinksGrid").data("kendoGrid");
                                grid.dataSource.read();
                            },
                            error: function (data, textStatus, xhr) {
                            }
                        });
                    }
                },
                No: {
                    label: "No",
                    callback: function () {

                    }
                }
            }
        });
    }


}]);
