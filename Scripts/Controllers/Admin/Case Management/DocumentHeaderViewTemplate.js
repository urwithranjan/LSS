lssMvcApp.controllerProvider.register("DocumentHeaderViewTemplateCtrl", ['$scope', 'commonLssService', '$http', '$stateParams', '$state', function ($scope, commonLssService, $http, $stateParams, $state) {
    updateTokens();

    var Env = localStorageService.get("userProfileData").EnvId;
    var EmployeeId = localStorageService.get("userProfileData").EmployeeId;
    var preventAction = false;

    $scope.Labels = commonLssService.getCurrentLabels();

    $scope.DocumentType = commonLssService.getLetterFormatState().obj.doctypedesc;
    $scope.Division = commonLssService.getLetterFormatState().obj.companyName;
    $scope.LineOfBusiness = commonLssService.getLetterFormatState().obj.LOBDesc;


    $scope.documentTemplateGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Document template Export', 'documentTemplateGrid'));

    $scope.documentTemplateSource = new kendo.data.DataSource({
        type: "json",
        transport: {
            parameterMap: function (options, operation) {
                if (operation !== "read" && options.models) {
                    return { models: kendo.stringify(options.models) };
                }

            },
            read: function (options) {

                $.ajax({
                    url: getCMDocHeaderTemplateAPI,
                    dataType: "json",
                    data: {
                        iEnvId: Env,
                        docTypeDivLobId: commonLssService.getLetterFormatState().obj.doc_type_div_lob_id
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
                    $.ajax({
                        url: insertUpdateDeleteDocHeaderTemplateAPI,
                        data: {
                            iEnvId: Env,
                            iHeaderId: options.data.header_id,
                            sHeaderDesc: options.data.header_short_desc,
                            sHeaderLabel: options.data.header_label,
                            sHeaderProc: options.data.header_proc,
                            sDataReqInd: options.data.data_required_ind,
                            iDocTypeDivLobId: commonLssService.getLetterFormatState().obj.doc_type_div_lob_id,
                            sflag: "I"
                        },
                        async: false,
                        cache: false,
                        success: function (result) {

                            var grid = $("#documentTemplateGrid").data("kendoGrid");
                            grid.dataSource.read();

                        },
                        error: function (result) {

                        }
                    });
            },

            update: function (options) {
                preventAction = false;               
                $.ajax({
                    url: insertUpdateDeleteDocHeaderTemplateAPI,
                    data: {
                        iEnvId: Env,
                        iHeaderId: options.data.header_id,
                        sHeaderDesc: options.data.header_short_desc,
                        sHeaderLabel: options.data.header_label,
                        sHeaderProc: options.data.header_proc,
                        sDataReqInd: options.data.data_required_ind,
                        iDocTypeDivLobId: commonLssService.getLetterFormatState().obj.doc_type_div_lob_id,
                        sflag: "U"
                    },
                    async: false,
                    cache: false,
                    success: function (result) {

                        var grid = $("#documentTemplateGrid").data("kendoGrid");
                        grid.dataSource.read();

                    },
                    error: function (result) {

                    }
                });

            },


        },

        schema: {
            model: {
                id: "header_id",
                fields: {
                   header_id: { type: "number" },
                   header_seq_no: { type: "number", editable: false, defaultValue: " " },
                    
                    header_short_desc: { type: "string", nullable: false,
                        validation: { required: true }
                    },
                  header_label: { type: "string" },
                  header_proc: { type: "string" },
                  data_required_ind: { type: "string", defaultValue: "N" }

                }
            }
        },
        pageSize: $scope.documentTemplateGridOptions.pageable.pageSize,
        requestStart: function (e) { //prevent grid navigation

            if (preventAction) {
                e.preventDefault();
            }
        },
    });

    $scope.documentTemplateGridOptions.dataSource = $scope.documentTemplateSource;

    $scope.documentTemplateGridOptions.toolbar = [{ name: "create", text: "",imageClass: "fa fa-plus-circle fa-2x fade1" }];
    $scope.documentTemplateGridOptions.dataBound = datalength;
    $scope.documentTemplateGridOptions.autobind = true;
    $scope.documentTemplateGridOptions.editable = {
        mode: "inline",
        confirmation: false
    };

    $scope.documentTemplateGridOptions.columns = [
         { command: [{ name: "edit", text: { edit: " ", cancel: " ", update: " " } }, { text: " ", imageClass: "k-icon k-delete", click: deleteItem }], title: "", width: "100px" },
                { field: "header_id", title: "header_id", hidden: true, menu: false },
                { field: "header_seq_no", title: $scope.Labels.SeqNoTitle },
                { field: "header_short_desc", title:$scope.Labels.HeaderDesc },//, editor: docTypeDropDownEditor
                { field: "header_label", title: $scope.Labels.HeaderLabel },
                { field: "header_proc", title: $scope.Labels.HeaderProc },
       {
           field: "data_required_ind", title: $scope.Labels.DataRequiredInd, headerAttributes: { style: "white-space: normal" },
           editor: "<label><input name='data_required_ind' type='radio' data-bind='checked:data_required_ind' value='Y'>&nbsp;Y&nbsp;</label>&nbsp;&nbsp;"
          + "<label><input name='data_required_ind' type='radio' data-bind='checked:data_required_ind' value='N'>&nbsp;N&nbsp;</label>"
       },


    ];

    function datalength(kendoEvent) {
        preventAction = false;
        commonLssService.CheckGrid('LSS Document template Export', 'documentTemplateGrid');

    }

    $scope.documentTemplateGridOptions.edit = function (e) {
        preventAction = true;

    }
   

    $scope.documentTemplateGridOptions.saveChanges = function () {
        preventAction = false;
    };
    $scope.documentTemplateGridOptions.cancel = function () {
        preventAction = false;
    };




    $scope.DocumentHeaderpage = function () {
        commonLssService.PanelId = 'DocumentHeaders';
        commonLssService.SysName = "Document Headers";
    }

    function deleteItem(e) {
        if (e)
            e.preventDefault();

        var msg = "";

        var dataItem = this.dataItem($(e.currentTarget).closest("tr"));
        msg = "Are you sure you want to delete (" + dataItem.header_short_desc + ") Dcoument Header Template?"
        bootbox.dialog({
            message: msg,
            title: "Alert",
            buttons: {
                Yes: {
                    label: $scope.Labels.Yes,
                    callback: function () {
                        var letterTypeDivLobId = dataItem.doc_type_div_lob_id,
                        letterTypeId = dataItem.doc_type_id,
                        lobCd = dataItem.line_of_business_cd,
                        divId = dataItem.division_id;

                        $.ajax({
                            url: insertUpdateDeleteDocHeaderTemplateAPI,
                            data: {
                                iEnvId: Env,
                                iHeaderId: dataItem.header_id,
                                sHeaderDesc: dataItem.header_short_desc,
                                sHeaderLabel: dataItem.header_label,
                                sHeaderProc: dataItem.header_proc,
                                sDataReqInd: dataItem.data_required_ind,
                                iDocTypeDivLobId: commonLssService.getLetterFormatState().obj.doc_type_div_lob_id,
                                sflag: "D"
                            },
                            async: false,
                            cache: false,
                            success: function (result) {
                                var grid = $("#documentTemplateGrid").data("kendoGrid");
                                grid.dataSource.read();
                            },
                            error: function (result) {

                            }
                        });
                    }
                },
                No: {
                    label: $scope.Labels.No,
                    callback: function () {

                    }
                }
            }
        });

    }

}])