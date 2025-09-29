lssMvcApp.controllerProvider.register("PageFamilyMaintCtrl", ['$scope', 'commonLssService', '$http', '$state', function ($scope, commonLssService, $http, $state) {
    updateTokens();
    commonLssService.setTitle("Page Family Maintenance");
    var Env = localStorageService.get("userProfileData").EnvId;
    var EmployeeId = localStorageService.get("userProfileData").EmployeeId;
    var preventAction = false;

    $scope.Labels = commonLssService.getCurrentLabels();
    
    $scope.pageFamilyMaintGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Page Family Maintenance Export', 'pageFamilyMaintGrid'));
    $scope.pageFamilyMaintSource = new kendo.data.DataSource({
        type: "json",
        transport: {
            parameterMap: function (options, operation) {
                if (operation !== "read" && options.models) {
                    return { models: kendo.stringify(options.models) };

                }

            },
            read: function (options) {
                $.ajax({
                    url: getPagesFamilyMaintData,
                    dataType: "json",
                    data: {
                        envId: Env
                    },
                    async: false,
                    cache: false,
                    success: function (result) {
                        options.success(result);
                    },
                    error: function (result) {
                        console.log(result)
                    }
                });
            },
            create: function (options) {
                preventAction = false;
                pageFamNameC = options.data.PAGE_Family_name;
                dicKeyC = options.data.DictionaryKey;

                $.ajax({
                    url: insertPageFamMaintAPI,
                    data: {
                        envId: Env,
                        pageFamName: pageFamNameC,
                        dicKey: dicKeyC,
                        empId: EmployeeId
                    },

                    async: false,
                    cache: false,
                    success: function (result) {
                        if (result == 0) {
                            bootbox.alert({
                                message: $scope.Labels.ErrorMsgDup,
                                title: "Error"
                            });
                        }
                        var grid = $("#pageFamilyMaintGrid").data("kendoGrid");
                        grid.dataSource.read();
                    },
                    error: function (result) {

                    }
                });
            },
            update: function (options) {
                preventAction = false;
                pageFamIdU = options.data.PAGE_family_ID,
                pageFamNameU = options.data.PAGE_Family_name;
                dicKeyU = options.data.DictionaryKey;

                $.ajax({
                    url: updatePageFamMaintAPI,

                    data: {
                        envId: Env,
                        pageFamId: pageFamIdU,
                        pageFamName: pageFamNameU,
                        dicKey: dicKeyU,
                        empId: EmployeeId
                    },
                    async: false,
                    cache: false,
                    success: function (result) {
                        if (result == 0) {
                            bootbox.alert({
                                message: $scope.Labels.ErrorMsgDup,
                                title: "Error"
                            });
                        }
                        var grid = $("#pageFamilyMaintGrid").data("kendoGrid");
                        grid.dataSource.read();
                        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                            $scope.$apply();
                        }


                    },
                    error: function (result) {

                    }
                });
            }
        },
        schema: {
            model: {
                id: "PAGE_family_ID",
                fields: {
                    PAGE_Family_name: { type: "string", validation: { required: true, required: { message: $scope.Labels.ErrorMsgPageFamName } } },
                    DictionaryKey: { type: "string", validation: { required: true, required: { message: $scope.Labels.ErrorMsgDicKey } } }
                }
            }
        },

        pageSize: $scope.pageFamilyMaintGridOptions.pageable.pageSize,

        requestStart: function (e) { //prevent grid navigation

            if (preventAction) {
                e.preventDefault();
            }
        }
    });
    $scope.pageFamilyMaintGridOptions.dataSource = $scope.pageFamilyMaintSource;
    $scope.pageFamilyMaintGridOptions.toolbar = [{
        name: "create", text: "", imageClass: "fa fa-plus-circle fa-2x fade1"
    }];
    $scope.pageFamilyMaintGridOptions.dataBound = datalength;
    $scope.pageFamilyMaintGridOptions.autobind = true;
    $scope.pageFamilyMaintGridOptions.editable = {
        mode: "inline",
        confirmation: false
    };

    $scope.pageFamilyMaintGridOptions.saveChanges = function () {
        preventAction = false;
    };

    $scope.pageFamilyMaintGridOptions.cancel = function () {
        preventAction = false;
    };

    $scope.pageFamilyMaintGridOptions.edit = function (e) {
        preventAction = true;
        $('#pageFamilyMaintGrid').delegate('tr:last .k-invalid', 'focusout', function () {
            //e.container.closest(".k-grid-content").css("overflow", "visible");
            e.container.closest(".k-grid-content").css("padding-bottom", "27px");
        });
    }

    $scope.pageFamilyMaintGridOptions.columns = [
               { field: "PAGE_family_ID", title: "PAGE_family_ID", hidden: true, menu: false },
               { field: "PAGE_Family_name", title: $scope.Labels.LabelPFamName },
               { field: "DictionaryKey", title: $scope.Labels.LabelDKey },
               { command: [{ name: "edit", text: { edit: " ", cancel: " ", update: " " } }, { text: " ", imageClass: "k-icon k-delete", click: deleteItem }], title: "" }
    ];

    function datalength(kendoEvent) {
        preventAction = false;
        commonLssService.CheckGrid('LSS Page Family Maintenance Export', 'pageFamilyMaintGrid');
    }

    function deleteItem(e) {
        if (e)
            e.preventDefault();
        var dataItem = this.dataItem($(e.currentTarget).closest("tr"));
        bootbox.dialog({
            message: $scope.Labels.MsgDeleteConf.replace("[PageFamName]", dataItem.PAGE_Family_name),
            title: "Alert",
            buttons: {
                Yes: {
                    label: "Yes",
                    callback: function () {
                        var pageFamIdD = dataItem.PAGE_family_ID;
                        $.ajax({
                            url: deletePageFamMaintAPI,
                            data: {
                                envId: Env,
                                pageFamilyID: pageFamIdD

                            },
                            async: false,
                            cache: false,
                            success: function (result) {
                                var grid = $("#pageFamilyMaintGrid").data("kendoGrid");
                                grid.dataSource.read();
                            },
                            error: function (result) {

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
