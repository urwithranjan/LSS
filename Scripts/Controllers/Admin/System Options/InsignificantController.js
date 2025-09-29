lssMvcApp.controllerProvider.register("InSignWordsCtrl", ['$scope', 'commonLssService', '$http', '$state', function ($scope, commonLssService, $http, $state) {
    updateTokens();
    $scope.$on("fieldSettingsLoaded", function (e, labels) {
    $scope.Labels = commonLssService.getCurrentLabels();
    var Env = localStorageService.get("userProfileData").EnvId;
    var EmployeeId = localStorageService.get("userProfileData").EmployeeId;
    var message = ""; //validation message

    
    commonLssService.setTitle("Insignificant Words");
    var preventAction = false;
    //Event Home Screen Starts from Here
    $scope.InsignificantHomeGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Insignificant Words Grid Export', 'InsignificantHomeGrid'));
    $scope.LoadInsignificantGrid = new kendo.data.DataSource({
        type: "json",

        transport: {
            parameterMap: function (options, operation) {
                if (operation !== "read" && options.models) {
                    return {
                        models: kendo.stringify(options.models)
                    };
                }
            },
            read: function (options) {
                $.ajax({
                    url: getInsignificantWordsData,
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
                    }
                });
            },

            update: function (options) {
                preventAction = false;
                $.ajax({
                    url: insertUpdateInsignificantWordData,
                    dataType: "json",
                    data: {
                        envId: Env,
                        insigWordId: options.data.insig_word_id,
                        typeCd: options.data.type_cd,
                        insigWord: options.data.insig_word,
                        statusCd: options.data.status_cd,
                        matInd: options.data.use_in_matter_match_ind,
                        compInd: options.data.use_in_company_match_ind,
                        comments: options.data.comments,
                        empId: EmployeeId,
                        Action: "Update"
                    },

                    async: false,
                    cache: false,
                    success: function (result) {
                        if (result > 0) {
                            bootbox.alert({
                                message: $scope.Labels.AdminInsignificantWordDuplicate,
                                title: "Error"
                            });
                        }
                        else {
                            var grid = $("#InsignificantHomeGrid").data("kendoGrid")
                            grid.dataSource.read();
                        }
                    },
                    error: function (result) {
                    }
                });
            },
            create: function (options) {
                preventAction = false;
                if (typeof options.data.comments === "undefined")
                 options.data.comments ="";
                $.ajax({
                    url: insertUpdateInsignificantWordData,
                    dataType: "json",
                    data: {
                        envId: Env,
                        insigWordId: 0,
                        typeCd: options.data.type_cd.value,
                        insigWord: options.data.insig_word,
                        statusCd: options.data.status_cd.value,
                        matInd: options.data.use_in_matter_match_ind.value,
                        compInd: options.data.use_in_company_match_ind.value,
                        comments: options.data.comments,
                        empId: EmployeeId,
                        Action: "Add"
                    },

                    async: false,
                    cache: false,
                    success: function (result) {
                        if (result > 0) {
                            bootbox.alert({
                                message: $scope.Labels.AdminInsignificantWordDuplicate,
                                title: "Error"
                            });
                        }
                        else {
                            var grid = $("#InsignificantHomeGrid").data("kendoGrid")
                            grid.dataSource.read();
                        }

                    },
                    error: function (result) {
                        bootbox.alert({
                            message: $scope.Labels.AdminInsignificantWordDuplicate,
                            title: "Error"
                        });
                    }
                });

            }
        },

        schema: {
            model: {
                id: "insig_word_id",
                fields: {
                    insig_word_id: {
                        type: "number"
                    },
                    insig_word: {
                        validation: {
                            required: {
                                message: "Insignificant Word is required."
                            }
                        }
                    },
                    type_cd: {
                        defaultValue: {
                            text: "Symbol", value: "S"
                        }
                    },
                    status_cd: {
                        defaultValue: {
                            text: "Active", value: "A"
                        }
                    },
                    use_in_matter_match_ind: {
                        defaultValue: {
                            text: "Yes", value: "Y"
                        }
                    },
                    use_in_company_match_ind: {
                        defaultValue: {
                            text: "Yes", value: "Y"
                        }
                    },
                }
            }
        },
        pageSize: $scope.InsignificantHomeGridOptions.pageable.pageSize,
        requestStart: function (e) { //prevent grid navigation
            if (preventAction) {
                e.preventDefault();
            }
        }

    });

    $scope.InsignificantHomeGridOptions.dataSource = $scope.LoadInsignificantGrid;
    $scope.InsignificantHomeGridOptions.toolbar = [{ name: "create", text: "", imageClass: "fa fa-plus-circle fa-2x fade1" }];



    $scope.InsignificantHomeGridOptions.autobind = true;
    $scope.InsignificantHomeGridOptions.editable = {
        mode: "inline",
        confirmation: false
    };
    $scope.InsignificantHomeGridOptions.columns = [

              {
                  field: "insig_word_id", title: $scope.Labels.AdminInsignificantWord, hidden: true, menu: false
              },
              {
                  field: "type_cd", title: $scope.Labels.AdminInsignificantWordHeaderTypeCd, editor: typeDropDownEditor,
                  minResizableWidth: 140
              },
              {
                  field: "insig_word", title: $scope.Labels.AdminInsignificantWordHeaderWords,
                  minResizableWidth: 140
              },
              {
                  field: "status_cd", title: $scope.Labels.AdminInsignificantWordHeaderStatusCd, editor: StatusDropDownEditor,
                  minResizableWidth: 140
              },
              {
                  field: "use_in_matter_match_ind", title: $scope.Labels.AdminInsignificantWordHeaderMatterMatchInd, editor: MatDropDownEditor,
                  minResizableWidth: 140
              },
              {
                  field: "use_in_company_match_ind", title: $scope.Labels.AdminInsignificantWordHeaderCompanyMatchInd, editor: CompDropDownEditor,
                  minResizableWidth: 140
              },
              {
                  field: "comments", title: $scope.Labels.AdminInsignificantCommon,
                  minResizableWidth: 140
              },
              { command: [{ name: "edit", text: { edit: " ", cancel: " ", update: " " } }, { text: " ", imageClass: "k-icon k-delete", click: deleteItem }], title: $scope.Labels.AdminInsignificantWordHeaderPageCtrl, width: "140px", menu: false }

    ];

    $scope.Type = [{ text: "Symbol", value: "S" },
                   { text: "Number", value: "N" },
                   { text: "Word", value: "W" }, ]

    $scope.Status = [{ text: "Active", value: "A" },
                  { text: "Inactive", value: "I" },
    ]

    $scope.Ind = [{ text: "Yes", value: "Y" },
                  { text: "No", value: "N" },
    ]

    function typeDropDownEditor(container, options) {
        $('<input id="Typeddl" required name="' + options.field + '"/>')
            .appendTo(container)
                .kendoDropDownList({
                    autoBind: true,
                    dataTextField: "text",
                    dataValueField: "value",
                    dataSource: $scope.Type,
                    dataBound: function (e) {
                        setTimeout(function () {
                            $('#Typeddl').data('kendoDropDownList').select(function (dataItem) {
                                return dataItem.value === $scope.typeCd;
                            });
                            if ($('#Typeddl').data('kendoDropDownList').select() === -1) { //check whether any item is selected
                                $('#Typeddl').data('kendoDropDownList').select(0);
                            }
                        });
                    }
                });
        container.css("overflow", "visible");
 
    }

    function StatusDropDownEditor(container, options) {
        $('<input id="Ststusddl" required name="' + options.field + '"/>')
                        .appendTo(container)
                            .kendoDropDownList({
                                autoBind: true,
                                dataTextField: "text",
                                dataValueField: "value",
                                dataSource: $scope.Status,
                                dataBound: function (e) {
                                    setTimeout(function () {
                                        $('#Ststusddl').data('kendoDropDownList').select(function (dataItem) {
                                            return dataItem.value === $scope.statusCd;
                                        });
                                        if ($('#Ststusddl').data('kendoDropDownList').select() === -1) { //check whether any item is selected
                                            $('#Ststusddl').data('kendoDropDownList').select(0);
                                        }
                                    });
                                }
                            });
    }

    function MatDropDownEditor(container, options) {
        $('<input id="Matddl" required name="' + options.field + '"/>')
            .appendTo(container)
                .kendoDropDownList({
                    autoBind: true,
                    dataTextField: "text",
                    dataValueField: "value",
                    dataSource: $scope.Ind,
                    dataBound: function (e) {
                        setTimeout(function () {
                            $('#Matddl').data('kendoDropDownList').select(function (dataItem) {
                                return dataItem.value === $scope.matterInd;
                            });
                            if ($('#Matddl').data('kendoDropDownList').select() === -1) { //check whether any item is selected
                                $('#Matddl').data('kendoDropDownList').select(0);
                            }
                        });
                    }
                });
    }

    function CompDropDownEditor(container, options) {
        $('<input id="Compddl" required name="' + options.field + '"/>')
            .appendTo(container)
                .kendoDropDownList({
                    autoBind: true,
                    dataTextField: "text",
                    dataValueField: "value",
                    dataSource: $scope.Ind,
                    dataBound: function (e) {
                        setTimeout(function () {
                            $('#Compddl').data('kendoDropDownList').select(function (dataItem) {
                                return dataItem.value === $scope.companyInd;
                            });
                            if ($('#Compddl').data('kendoDropDownList').select() === -1) { //check whether any item is selected
                                $('#Compddl').data('kendoDropDownList').select(0);
                            }
                        });
                    }
                });
    }
    $scope.InsignificantHomeGridOptions.edit = function (e) {
        if (e.model.isNew() != true) {
            $scope.typeCd = e.model.type_cd;
            $scope.statusCd = e.model.status_cd;
            $scope.matterInd = e.model.use_in_matter_match_ind;
            $scope.companyInd = e.model.use_in_company_match_ind;
        }
        preventAction = true;
    }
    $scope.InsignificantHomeGridOptions.cancel = function (e) {
        preventAction = false;
    }
    $scope.InsignificantHomeGridOptions.dataBound = function (e) {
        commonLssService.CheckGrid('LSS Insignificant Words Grid Export', 'InsignificantHomeGrid');
        preventAction = false;
    }
    function deleteItem(e) {
        if (e)
            e.preventDefault();
        var dataItem = this.dataItem($(e.currentTarget).closest("tr"));
        bootbox.dialog({
            message: $scope.Labels.AdminInsignificantWordDeleteConfirmation,
            title: "Alert",
            buttons: {
                Yes: {
                    label: "Yes",
                    callback: function () {
                        var appPhaseId = dataItem.insig_word_id;
                        $.ajax({
                            url: deleteInsignificantWordsData,
                            data: {
                                envId: Env,
                                insigWordId: appPhaseId

                            },
                            async: false,
                            cache: false,
                            success: function (result) {
                                var grid = $("#InsignificantHomeGrid").data("kendoGrid")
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
    });
}]);